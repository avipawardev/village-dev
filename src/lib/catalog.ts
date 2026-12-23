export const NAV=[
 {mr:'मुख्यपृष्ठ',en:'Home',path:''},
 {mr:'आमच्या बाबत',en:'About',children:[{mr:'गावाची ओळख',en:'About the village',path:'about'},{mr:'ग्रामपंचायत प्रशासन',en:'Administration',path:'administration'},{mr:'इतिहास व यशोगाथा',en:'History & achievements',path:'history'},{mr:'पुरस्कार व सन्मान',en:'Awards',path:'awards'}]},
 {mr:'निधी व अनुदान',en:'Funds & grants',path:'funds'}, {mr:'लाभार्थी यादी',en:'Beneficiaries',path:'beneficiaries'}, {mr:'नागरिकांची सनद',en:'Citizen charter',path:'charter'},
 {mr:'योजना व कार्यक्रम',en:'Schemes & events',children:[{mr:'शासकीय योजना',en:'Government schemes',path:'schemes'},{mr:'शासन निर्णय',en:'Government decisions',path:'upcoming-schemes'},{mr:'कार्यक्रम',en:'Events',path:'events'},{mr:'गॅलरी',en:'Gallery',path:'gallery'},{mr:'सूचना',en:'Notices',path:'notices'}]},
 {mr:'अभियान',en:'Campaigns',children:[{mr:'पंचायतराज अभियान',en:'Panchayat Raj Mission',path:'panchayat-raj'},{mr:'माझी वसुंधरा',en:'Majhi Vasundhara',path:'vasundhara'},{mr:'स्वच्छ भारत',en:'Swachh Bharat',path:'swachh-bharat'},{mr:'पाणी पुरवठा',en:'Water supply',path:'water'},{mr:'घनकचरा व्यवस्थापन',en:'Waste management',path:'waste'}]},
 {mr:'इतर',en:'Other services',children:[{mr:'जमा खर्च',en:'Income & expenditure',path:'accounts'},{mr:'ग्रामविकास कामे',en:'Development works',path:'works'},{mr:'माहिती अधिकार',en:'Right to information',path:'rti'},{mr:'कर भरणा',en:'Tax payment',path:'tax'},{mr:'सोई-सुविधा',en:'Digital facilities',path:'facilities'}]},
 {mr:'तक्रार नोंदणी',en:'Register complaint',path:'contact'}
] as const;
export const EXTRA=[{path:'grievance',mr:'तक्रार निवारण',en:'Grievance desk'},{path:'pay-tax',mr:'कर व बिले',en:'Tax & bills'},{path:'online-pay-tax',mr:'ऑनलाइन कर भरणा',en:'Online tax payment'},{path:'declarations',mr:'स्वयंघोषणापत्रे',en:'Self-declarations'},{path:'weather',mr:'हवामान अंदाज',en:'Weather'},{path:'links',mr:'जनसुविधा लिंक्स',en:'Useful government links'}];
export const PAGES:{mr:string;en:string;path:string}[]=[...NAV.flatMap<{mr:string;en:string;path:string}>(n=>'children' in n?[...n.children]:[{mr:n.mr,en:n.en,path:n.path}]),...EXTRA];
type Field={key:string;label:string;type?:'number'|'text'|'select';options?:string[]};
export type Module={key:string;name:string;mr:string;pages:string[];fields?:Field[];kind?:'table'|'documents'|'cards'};
const f=(key:string,label:string,type:Field['type']='text',options?:string[]):Field=>({key,label,type,options});
export const MODULES:Module[]=[
 {key:'officials',name:'Government officials',mr:'शासकीय पदाधिकारी',pages:[''],fields:[f('position','Position')]},
 {key:'members',name:'Panchayat members',mr:'ग्रामपंचायत सदस्य',pages:['','about','administration'],fields:[f('position','Position')]},
 {key:'schools',name:'Schools',mr:'शाळा',pages:['administration'],fields:[f('address','Address'),f('phone','Contact')]},
 {key:'personalities',name:'Notable residents',mr:'गौरवशाली व्यक्ती',pages:['about']},
 {key:'roles',name:'Roles and responsibilities',mr:'जबाबदारी आणि भूमिका',pages:['about'],kind:'table',fields:[f('responsibility','Responsibility')]},
 {key:'contacts',name:'Emergency contacts',mr:'आपत्कालीन संपर्क',pages:['about'],fields:[f('phone','Phone number')]},
 {key:'highlights',name:'Village highlights',mr:'विशेष आकर्षणे',pages:['']},
 {key:'history',name:'Village history',mr:'गावाचा इतिहास',pages:['history']},
 {key:'awards',name:'Awards',mr:'पुरस्कार व सन्मान',pages:['awards']},
 {key:'funds',name:'Funds & grants',mr:'निधी व अनुदान',pages:['funds'],kind:'table',fields:[f('sanctioned','Sanctioned (₹)','number'),f('received','Received (₹)','number'),f('spent','Spent (₹)','number'),f('year','Year')]},
 {key:'beneficiaries',name:'Beneficiary list',mr:'लाभार्थी यादी',pages:['beneficiaries'],kind:'table',fields:[f('scheme','Scheme'),f('year','Year')]},
 {key:'charter',name:'Citizen services',mr:'नागरिकांची सनद',pages:['charter'],kind:'table',fields:[f('documents','Required documents'),f('fee','Fee (₹)','number'),f('days','Working days','number'),f('officer','Officer')]},
 {key:'schemes',name:'Government schemes',mr:'शासकीय योजना',pages:['schemes']},
 {key:'upcoming-schemes',name:'Government decisions',mr:'शासन निर्णय',pages:['upcoming-schemes'],kind:'documents'},
 {key:'events',name:'Events & programs',mr:'कार्यक्रम व उपक्रम',pages:['','events']},
 {key:'gallery',name:'Photo & video gallery',mr:'फोटो व व्हिडिओ',pages:['','gallery'],fields:[f('mediaType','Media type','select',['Photo','Video'])]},
 {key:'notices',name:'Notices',mr:'सूचना',pages:['','notices']},
 {key:'panchayat-raj',name:'Panchayat Raj Mission',mr:'पंचायतराज अभियान',pages:['panchayat-raj']},
 {key:'vasundhara',name:'Majhi Vasundhara',mr:'माझी वसुंधरा',pages:['vasundhara']},
 {key:'swachh-bharat',name:'Swachh Bharat',mr:'स्वच्छ भारत',pages:['swachh-bharat']},
 {key:'water',name:'Water supply',mr:'पाणी पुरवठा',pages:['water']},
 {key:'waste',name:'Waste management',mr:'घनकचरा',pages:['waste']},
 {key:'accounts',name:'Income & expenditure',mr:'जमा खर्च पत्रक',pages:['accounts'],kind:'table',fields:[f('income','Income (₹)','number'),f('expense','Expense (₹)','number'),f('year','Year')]},
 {key:'works',name:'Development works',mr:'ग्रामविकास कामे',pages:['works'],kind:'table',fields:[f('scheme','Scheme'),f('sanctioned','Sanctioned (₹)','number'),f('spent','Spent (₹)','number'),f('workStatus','Status','select',['Planned','In progress','Completed'])]},
 {key:'rti',name:'RTI documents',mr:'माहिती अधिकार',pages:['rti'],kind:'documents'},
 {key:'declarations',name:'Self-declaration PDFs',mr:'स्वयंघोषणापत्रे',pages:['declarations'],kind:'documents'},
 {key:'certificates',name:'Distributed certificates',mr:'वितरित दाखले',pages:[],kind:'table',fields:[f('type','Certificate type'),f('count','Count','number')]},
 {key:'links',name:'Useful links',mr:'जनसुविधा लिंक्स',pages:['links']},
];
export const getModule=(key:string)=>MODULES.find(x=>x.key===key);
export const defaultVillage={descriptionMr:'गावाच्या शाश्वत विकासासाठी आणि नागरिकांना डिजिटल सेवा उपलब्ध करून देण्यासाठी ग्रामपंचायत कटिबद्ध आहे.',descriptionEn:'Serving residents through accessible civic information, public services and transparent village development.',heroImage:'/village-hero.png',logo:'',phone:'',email:'',address:'',officeHours:'',quoteMr:'लोकसहभागातून गावाचा विकास.',quoteEn:'Together we build a better village.',population:'',wards:'',voters:'',maleVoters:'',femaleVoters:'',properties:'',paymentUrl:'',qrImage:'',weatherUrl:''};
