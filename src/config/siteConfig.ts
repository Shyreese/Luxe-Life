export const PROPERTY_NAME = "The Sacramento Condo";
export const PROPERTY_ADDRESS = "North Natomas, Sacramento, CA 95835";

export const MANAGER = {
  name: "Amy Flatt",
  firstName: "Amy",
  email: "info@luxelp.com",
};

export const PROPERTY_MANAGER_PHOTO: string | null = null;

export const MANAGER_MAILTO = `mailto:${MANAGER.email}`;

export function managerMailto(subject: string) {
  return `${MANAGER_MAILTO}?subject=${encodeURIComponent(subject)}`;
}

export const ISSUE_MAILTO = managerMailto(`Issue at ${PROPERTY_NAME}`);
export const EXTEND_MAILTO = managerMailto(`Extend my stay at ${PROPERTY_NAME}`);

export const PHONE = {
  display: "Email LuxeLife",
  tel: `mailto:${MANAGER.email}`,
};

export const PRICING = {
  from: "From $4,000 per month",
  perNight: "About $133 per night",
  seasonNote: "Rates vary by season",
  minimum: "30 days minimum",
  monthlyRate: "$4,000",
};

export const COMPARE_HOTEL_MONTHLY = "Approximately $8,900 per month";
export const PRICING_NOTES = [PRICING.seasonNote, PRICING.perNight, PRICING.minimum];
