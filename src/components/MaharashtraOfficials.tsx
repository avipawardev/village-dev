// Directory sources: https://rdd.maharashtra.gov.in/en/ and https://divcomcsn.maharashtra.gov.in/en/
// Portraits and logos from the Khadki reference. Review appointments before publication.
const ministers = [
  ['gore','जयकुमार गोरे','Jayakumar Gore','माननीय मंत्री, ग्रामविकास व पंचायतराज विभाग','Minister, Rural Development and Panchayat Raj'],
  ['shinde','एकनाथ शिंदे','Eknath Shinde','माननीय उपमुख्यमंत्री','Deputy Chief Minister'],
  ['fadnavis','देवेंद्र फडणवीस','Devendra Fadnavis','माननीय मुख्यमंत्री','Chief Minister'],
  ['pawar','सुनेत्रा अजित पवार','Sunetra Ajit Pawar','माननीय उपमुख्यमंत्री','Deputy Chief Minister'],
  ['kadam','योगेश कदम','Yogesh Kadam','माननीय राज्यमंत्री, ग्रामविकास व पंचायतराज विभाग','Minister of State, Rural Development and Panchayat Raj']
];
const officers = [
  ['pulkundwar','डॉ. चंद्रकांत पुलकुंडवार','Dr. Chandrakant Pulkundwar','सचिव, ग्रामविकास व पंचायतराज विभाग','Secretary, Rural Development and Panchayat Raj'],
  ['sreekanth','जी. श्रीकांत','G. Sreekanth','विभागीय आयुक्त, छत्रपती संभाजीनगर','Divisional Commissioner, Chhatrapati Sambhajinagar']
];

export default function MaharashtraOfficials({district,lang}:{district:string;lang:'mr'|'en'}) {
  const regional = /^(chhatrapati sambhajinagar|aurangabad|jalna|beed|dharashiv|osmanabad|latur|nanded|parbhani|hingoli|छत्रपती संभाजीनगर|औरंगाबाद|जालना|बीड|धाराशिव|उस्मानाबाद|लातूर|नांदेड|परभणी|हिंगोली)$/i;
  const includeCommissioner = district.split('/').some(part=>regional.test(part.trim()));
  function card([id,mr,en,roleMr,roleEn]:string[]) {
    const name=lang==='mr'?mr:en;
    return <article key={id}>
      <img src={'/maharashtra/'+id+'.webp'} alt={name}/>
      <h3>{name}</h3>
      <p>{lang==='mr'?roleMr:roleEn}</p>
    </article>;
  }
  return <div className="mh-directory">
    <div>{ministers.map(card)}</div>
    <div>{officers.slice(0,includeCommissioner?2:1).map(card)}</div>
  </div>;
}
