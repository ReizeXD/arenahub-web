export interface BookingCourtInfo {
  id: string;
  name: string;
  sport: string;
  address: string;
  pricePerHourInCents: number;
  imageUrl: string;
  openingHour: number;
  closingHour: number;
}

export interface BookingCourtReader {
  findById(courtId: string): Promise<BookingCourtInfo | null>;
}
