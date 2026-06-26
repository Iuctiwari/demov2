export const metadata = {
  title: 'Disclaimer',
  description: 'Disclaimer information.',
};

const paragraphs = [
  'The information provided on this website is for general informational purposes only. While we strive to keep the information accurate and up to date, we make no representations or warranties of any kind, express or implied, about the completeness, accuracy, reliability, suitability, or availability of the information, products, services, or related graphics contained on the website.',
  'Any reliance you place on such information is strictly at your own risk. We will not be liable for any loss or damage, including without limitation, indirect or consequential loss or damage, or any loss or damage whatsoever arising from loss of data or profits arising out of, or in connection with, the use of this website.',
  'Through this website, you may be able to link to other websites which are not under our control. We have no control over the nature, content, and availability of those sites. The inclusion of any links does not necessarily imply a recommendation or endorse the views expressed within them.',
  'Every effort is made to keep the website up and running smoothly. However, we take no responsibility for, and will not be liable for, the website being temporarily unavailable due to technical issues beyond our control.',
  'This page is currently placeholder content and can be updated with your final legal text at any time.'
];

export default function DisclaimerPage() {
  return (
    <section style={{ background:'#f8fafc', minHeight:'70vh', padding:'72px 20px' }}>
      <div style={{ maxWidth:'900px', margin:'0 auto', background:'#fff', border:'1px solid #e2e8f0', borderRadius:'20px', padding:'36px 30px', boxShadow:'0 18px 44px rgba(15,23,42,0.06)' }}>
        <p style={{ margin:'0 0 10px', color:'#11244c', fontSize:'12px', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase' }}>Legal</p>
        <h1 style={{ margin:'0 0 18px', color:'#0f172a', fontSize:'clamp(2rem,4vw,3rem)', lineHeight:1.1, fontWeight:800 }}>Disclaimer</h1>
        <div style={{ display:'grid', gap:'16px', color:'#475569', fontSize:'16px', lineHeight:1.85 }}>
          {paragraphs.map((paragraph, index) => <p key={index} style={{ margin:0 }}>{paragraph}</p>)}
        </div>
      </div>
    </section>
  );
}
