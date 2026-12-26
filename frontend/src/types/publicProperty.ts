import type { CaseContact } from "./caseContact";
import type { ListingCase } from "./listingCase";
import type { MediaAsset } from "./media";

export type PublicProperty = ListingCase & {
  cover: MediaAsset | null;
  mediaAssets: MediaAsset[];
  contacts: CaseContact[];
};
