import { HeartIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "~/components/ui/button";
import { loginHrefReturningTo } from "~/features/favorites/pending-favorite";

/** "Mis favoritos" beside the cart; without a session, signing in first. */
export function FavoritesNavButton({
	isAuthenticated,
}: {
	isAuthenticated: boolean;
}) {
	return (
		<Button
			asChild
			className="size-[42px] rounded-full"
			size="icon"
			variant="ghost"
		>
			<Link
				aria-label="Mis favoritos"
				href={
					isAuthenticated ? "/favorites" : loginHrefReturningTo("/favorites")
				}
			>
				<HeartIcon />
			</Link>
		</Button>
	);
}
