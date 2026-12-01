import {
  CourtAvailabilityResponseDTO,
  CourtDTO,
  CourtDetailResponseDTO,
  CourtFiltersDTO,
  CourtsListResponseDTO,
} from '../types/api';
import { apiRequest } from './apiClient';

export async function listCourts(filters: CourtFiltersDTO = {}): Promise<CourtDTO[]> {
  const params = new URLSearchParams();
  if (filters.sport) {
    params.set('sport', filters.sport);
  }
  const trimmedQuery = filters.query?.trim();
  if (trimmedQuery) {
    params.set('q', trimmedQuery);
  }

  const queryString = params.toString();
  const path = queryString ? `/courts?${queryString}` : '/courts';
  const data = await apiRequest<CourtsListResponseDTO>(path, { method: 'GET' });
  return data.courts;
}

export async function getCourtById(courtId: string): Promise<CourtDTO> {
  const encodedId = encodeURIComponent(courtId);
  const data = await apiRequest<CourtDetailResponseDTO>(`/courts/${encodedId}`, { method: 'GET' });
  return data.court;
}

export async function getCourtAvailability(
  courtId: string,
  date: string,
): Promise<CourtAvailabilityResponseDTO> {
  const encodedId = encodeURIComponent(courtId);
  const encodedDate = encodeURIComponent(date);
  return apiRequest<CourtAvailabilityResponseDTO>(
    `/courts/${encodedId}/availability?date=${encodedDate}`,
    { method: 'GET' },
  );
}
