export type ShortLink = {
  id: string;
  slug: string;
  target: string;
  enabled: boolean;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
};

export type ScanEvent = {
  id: string;
  slug: string;
  ts: string;
  ua_family: string | null;
  device_type: string | null;
  country: string | null;
  ip_hash: string | null;
  ref: string | null;
};

