// A club as an administrator describes it. An empty federationId is a deliberate
// placement directly under WSKO, so "not chosen yet" is null.
export interface ClubDetails {
  name: string;
  countryCode: string;
  city: string;
  federationId: string | null;
}

export const trimmedDetails = (d: ClubDetails): ClubDetails => ({ ...d, name: d.name.trim(), city: d.city.trim() });

export const completeDetails = (d: ClubDetails): boolean =>
  d.name.trim() !== "" && d.countryCode !== "" && d.city.trim() !== "" && d.federationId !== null;
