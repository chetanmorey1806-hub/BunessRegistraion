// Documents attached to a customer's service request (stored in the enquiries table).
import { q } from '../db.js';
import { HttpError } from './validate.js';
import { deleteStoredFile, displayName } from './upload.js';

const MAX_PER_REQUEST = 40;

export const listEnquiryDocs = (enquiryId) =>
  q('SELECT id, original_name, mime_type, size, uploaded_by, created_at FROM enquiry_documents WHERE enquiry_id = ? ORDER BY id DESC', [enquiryId]);

export async function saveEnquiryDocs(enquiryId, files, by) {
  if (!files?.length) throw new HttpError(400, 'Please choose at least one file.');
  const [{ n }] = await q('SELECT COUNT(*) n FROM enquiry_documents WHERE enquiry_id = ?', [enquiryId]);
  if (n + files.length > MAX_PER_REQUEST) {
    files.forEach((f) => deleteStoredFile(f.filename));
    throw new HttpError(400, `A request can have up to ${MAX_PER_REQUEST} documents.`);
  }
  for (const f of files) {
    await q('INSERT INTO enquiry_documents SET ?', [{
      enquiry_id: enquiryId, original_name: displayName(f), stored_name: f.filename, mime_type: f.mimetype.slice(0, 120), size: f.size, uploaded_by: by,
    }]);
  }
}

/** Deletes a request together with its document files, so no ID proofs are left on the disk. */
export async function deleteEnquiry(enquiryId) {
  const docs = await q('SELECT stored_name FROM enquiry_documents WHERE enquiry_id = ?', [enquiryId]);
  await q('DELETE FROM enquiries WHERE id = ?', [enquiryId]);
  docs.forEach((d) => deleteStoredFile(d.stored_name));
}
