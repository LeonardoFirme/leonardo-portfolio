export interface ProfileSocial {
  readonly github: string;
  readonly linkedin: string;
  readonly instagram: string;
  readonly whatsapp: string;
}

export interface Profile {
  readonly name: string;
  readonly role: string;
  readonly headline: string;
  readonly description: string;
  readonly location: string;
  readonly available: boolean;
  readonly avatar: string;
  readonly email: string;
  readonly social: ProfileSocial;
  readonly technologies: readonly string[];
}

export interface ApiResponse<T> {
  readonly success: boolean;
  readonly data: T;
}