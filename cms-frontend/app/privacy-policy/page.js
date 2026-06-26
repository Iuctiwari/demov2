export const metadata = {
  title: 'Privacy Policy',
  description: 'Privacy policy information.',
};

const paragraphs = [
  'This Privacy Policy explains how information may be collected, used, stored, and protected when visitors interact with this website, submit inquiries, or subscribe for updates. We only collect information necessary to respond to requests, improve our services, and maintain website functionality.',
  'Personal details such as name, phone number, email address, and company information may be provided voluntarily through forms. This information is used only for communication, quotation support, customer service, or internal record keeping. We do not sell personal information to third parties.',
  'Reasonable technical and administrative safeguards are used to protect submitted information. However, no internet-based transmission or storage system can be guaranteed to be completely secure, so users should share information with normal caution.',
  'This page is currently placeholder content and can be updated with your final legal text at any time.'
];

export default function PrivacyPolicyPage() {
  return (
    <section style={{ background:'#f8fafc', minHeight:'70vh', padding:'72px 20px' }}>
      <div style={{ maxWidth:'900px', margin:'0 auto', background:'#fff', border:'1px solid #e2e8f0', borderRadius:'20px', padding:'36px 30px', boxShadow:'0 18px 44px rgba(15,23,42,0.06)' }}>
        <p style={{ margin:'0 0 10px', color:'#11244c', fontSize:'12px', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase' }}>Legal</p>
        <h1 style={{ margin:'0 0 18px', color:'#0f172a', fontSize:'clamp(2rem,4vw,3rem)', lineHeight:1.1, fontWeight:800 }}>Privacy Policy</h1>
        <div style={{ display:'grid', gap:'16px', color:'#475569', fontSize:'16px', lineHeight:1.85 }}>
          {paragraphs.map((paragraph, index) => <p key={index} style={{ margin:0 }}>{paragraph}</p>)}
        </div>
      </div>
    </section>
  );
}
