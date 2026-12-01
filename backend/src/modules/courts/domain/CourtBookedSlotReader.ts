export interface FindBookedStartsInputDTO {
  courtId: string;
  dayStart: Date;
  dayEnd: Date;
}

export interface CourtBookedSlotReader {
  findBookedStarts(input: FindBookedStartsInputDTO): Promise<Date[]>;
}
