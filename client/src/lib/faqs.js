// Questions on /faq. General answers only — the expert confirms what applies to each case.
export const FAQ_GROUPS = [
  {
    id: 'company', label: 'Company registration',
    items: [
      { q: 'Which is better for me: Private Limited Company or LLP?', a: 'A Private Limited Company suits businesses that want to raise investment or issue shares (ESOPs). An LLP has fewer yearly compliances and suits professional and family businesses. Our expert compares both for your plan before you decide.' },
      { q: 'What is the difference between a Private and a Public Limited Company?', a: 'A Private Limited Company needs at least 2 directors and 2 shareholders and cannot invite the public to buy its shares. A Public Limited Company needs at least 3 directors and 7 shareholders, and can raise money from the public, but has more compliance.' },
      { q: 'How many people do I need to start a company?', a: 'At least 2 directors and 2 shareholders for a Private Limited Company (the same people can be both). One person can start a One Person Company (OPC). At least one director must be resident in India.' },
      { q: 'What documents are needed for company registration?', a: 'PAN and Aadhaar of all directors, a passport-size photo, a recent bank statement or utility bill as address proof, and proof of the registered office address (rent agreement or ownership proof with a recent utility bill and the owner\'s NOC).' },
      { q: 'Can I use my home address as the registered office?', a: 'Yes. You need a recent utility bill of the address and a no-objection letter from the owner. You can also use a virtual office address.' },
      { q: 'Is there a minimum capital to start a company?', a: 'No. There is no minimum paid-up capital for a Private Limited Company. Many founders start with ₹1 lakh or less.' },
    ],
  },
  {
    id: 'gst', label: 'GST',
    items: [
      { q: 'Who must register for GST?', a: 'Businesses selling goods with yearly turnover above ₹40 lakh (₹20 lakh in some states), service providers above ₹20 lakh (₹10 lakh in special category states), and anyone selling online through e-commerce or selling across states in most cases.' },
      { q: 'What documents are needed for GST registration?', a: 'PAN and Aadhaar of the owner or partners/directors, a photo, proof of business address (rent agreement or ownership proof with an electricity bill) and bank account details. Companies and LLPs also need their incorporation certificate.' },
      { q: 'Can I get GST registration with a virtual office?', a: 'Yes, if the workspace and its documents meet GST rules. We help you with a suitable co-working arrangement and the agreement, NOC and utility bill copies.' },
      { q: 'What happens if I miss a GST return?', a: 'A late fee and interest apply for every day of delay, and you cannot file the next return until the missed one is filed. Long delays can lead to cancellation of the registration.' },
      { q: 'What is the QRMP scheme?', a: 'Small taxpayers with turnover up to ₹5 crore can file GSTR-3B quarterly while paying tax monthly. It reduces the number of returns you file.' },
    ],
  },
  {
    id: 'itr', label: 'Income tax',
    items: [
      { q: 'Which income tax regime should I choose?', a: 'The new regime has lower rates but fewer deductions; the old regime allows deductions like 80C, HRA and home loan interest. Use our income tax calculator, or let our expert compare both for you.' },
      { q: 'What is the due date for filing ITR?', a: 'Usually 31 July for individuals who do not need an audit, and 31 October for those who do. Dates can be extended by the government; see our Income Tax Calendar for the current dates.' },
      { q: 'Do I need to file ITR if my income is below the taxable limit?', a: 'It is not always mandatory, but filing helps for loans, visas and claiming refunds of TDS. It is mandatory in some cases, such as high-value deposits or foreign travel spends.' },
      { q: 'I got an income tax notice. What should I do?', a: 'Do not ignore it. Note the deadline, then share the notice with our expert. We explain what it means and prepare a proper reply.' },
    ],
  },
  {
    id: 'account', label: 'Payments & your account',
    items: [
      { q: 'How do I pay?', a: 'Once our expert confirms the fee, a Pay button appears on your request in My Account. You can pay by UPI, card, net banking or wallet through Razorpay, and download the receipt instantly.' },
      { q: 'How do I share documents safely?', a: 'Log in, open your request and upload the files there. Only you and the RegisterNow team can open them. Never share an OTP, PIN or password with anyone.' },
      { q: 'How will I know the status of my work?', a: 'Every request has a live tracker in My Account, and we email you (and WhatsApp you where set up) whenever the status changes.' },
      { q: 'Can I get a refund?', a: 'Yes, as per our refund policy, depending on how much work has been done. Government fees already paid cannot be refunded.' },
    ],
  },
];
