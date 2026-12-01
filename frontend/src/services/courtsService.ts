import {
  CourtAvailabilityResponseDTO,
  CourtDTO,
  CourtDetailResponseDTO,
  CourtFiltersDTO,
  CourtsListResponseDTO,
  CreateCourtInputDTO,
  UpdateCourtInputDTO,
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

export async function listMyCourts(): Promise<CourtDTO[]> {
  const data = await apiRequest<CourtsListResponseDTO>('/courts/mine', {
    method: 'GET',
    auth: true,
  });
  return data.courts;
}

export async function createCourt(input: CreateCourtInputDTO): Promise<CourtDTO> {
  const data = await apiRequest<CourtDetailResponseDTO>('/courts', {
    method: 'POST',
    body: input,
    auth: true,
  });
  return data.court;
}

export async function updateCourt(courtId: string, input: UpdateCourtInputDTO): Promise<CourtDTO> {
  const encodedId = encodeURIComponent(courtId);
  const data = await apiRequest<CourtDetailResponseDTO>(`/courts/${encodedId}`, {
    method: 'PUT',
    body: input,
    auth: true,
  });
  return data.court;
}

export async function deleteCourt(courtId: string): Promise<void> {
  const encodedId = encodeURIComponent(courtId);
  await apiRequest<void>(`/courts/${encodedId}`, {
    method: 'DELETE',
    auth: true,
  });
}
