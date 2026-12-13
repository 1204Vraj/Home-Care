import { Ticket } from './ticket.model';

export interface SupportResponse {
  items: Ticket[];
  totalCount: number;
}
