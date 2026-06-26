export const metadata = {
  title: 'Terms and Conditions',
  description: 'Terms and conditions information.',
};

const paragraphs = [
  'These Terms and Conditions describe the basic rules for using this website, browsing product information, submitting inquiries, and interacting with business contact forms. By using the site, visitors agree to use it only for lawful and genuine business or informational purposes.',
  'All website text, layouts, branding, product descriptions, graphics, and media remain the property of the business unless otherwise stated. Content may not be copied, reproduced, or reused in a misleading way without prior written permission.',
  'Information published on this website is provided for general business reference and may be updated, modified, or removed without notice. Product specifications, availability, and commercial terms should always be confirmed directly before placing any order or relying on the information for a business decision.',
  'This page currently contains placeholder text and can be replaced later with your approved legal copy.'
];

export default function TermsPage() {
  return (
    <section style={{ background:'#f8fafc', minHeight:'70vh', padding:'72px 20px' }}>
      <div style={{ maxWidth:'900px', margin:'0 auto', background:'#fff', border:'1px solid #e2e8f0', borderRadius:'20px', padding:'36px 30px', boxShadow:'0 18px 44px rgba(15,23,42,0.06)' }}>
        <p style={{ margin:'0 0 10px', color:'#11244c', fontSize:'12px', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase' }}>Legal</p>
        <h1 style={{ margin:'0 0 18px', color:'#0f172a', fontSize:'clamp(2rem,4vw,3rem)', lineHeight:1.1, fontWeight:800 }}>Terms and Conditions</h1>
        <div style={{ display:'grid', gap:'16px', color:'#475569', fontSize:'16px', lineHeight:1.85 }}>
          {paragraphs.map((paragraph, index) => <p key={index} style={{ margin:0 }}>{paragraph}</p>)}
        </div>
      </div>
    </section>
  );
}
