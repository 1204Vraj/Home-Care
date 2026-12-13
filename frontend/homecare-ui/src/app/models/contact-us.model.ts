export interface ContactUsRequest {
    firstName : string;
    lastName  : string;
    phone     : string;
    email     : string;
    message   : string;
  }
  
  export interface ContactUsResponse {
    success : boolean;
    message : string;
  }
  
  export interface ContactUsListItem {
    id        : number;
    name      : string;
    email     : string;
    phone     : string;
    message   : string;
    createdAt : string;
  }