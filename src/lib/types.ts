export type Role='super'|'village';
export interface Village {id:string; slug:string; nameMr:string; nameEn:string; district:string; taluka:string; descriptionMr:string; descriptionEn:string; status:'active'|'suspended'; demo:boolean; heroImage:string; logo:string; phone:string; email:string; address:string; officeHours:string; quoteMr:string; quoteEn:string; established?:string;area?:string;town?:string;station?:string;airport?:string;population:string; wards:string; voters:string; maleVoters:string; femaleVoters:string; properties:string; paymentUrl:string; qrImage:string; weatherUrl:string; createdAt:string; updatedAt:string;}
export interface User {id:string;username:string;passwordHash:string;role:Role;villageId?:string;active:boolean;createdAt:string;updatedAt:string;}
export interface Session {id:string;userId:string;expiresAt:string;createdAt:string;}
export interface ContentRecord {id:string;villageId:string;category:string;titleMr:string;titleEn:string;bodyMr:string;bodyEn:string;date:string;imageUrl:string;fileUrl:string;link:string;status:string;published:boolean;fields:Record<string,string>;createdAt:string;updatedAt:string;}
export interface Complaint {id:string;villageId:string;name:string;phone:string;message:string;attachment:string;status:'new'|'in-progress'|'resolved';response:string;createdAt:string;updatedAt:string;}
export interface Media {id:string;villageId:string;name:string;mime:string;data:string;size:number;private:boolean;createdAt:string;}
export interface Visit {id:string;villageId:string;visitor:string;path:string;createdAt:string;}
export type Tables={villages:Village;users:User;sessions:Session;records:ContentRecord;complaints:Complaint;media:Media;visits:Visit};
export type Table=keyof Tables;
