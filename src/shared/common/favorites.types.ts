import type { z } from "zod";

import type { favoriteListItemSchema } from "~/schemas/favorites.schemas";

export type FavoriteListItem = z.output<typeof favoriteListItemSchema>;
