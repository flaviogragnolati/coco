import Link from "next/link";

import {
	type AdminEntity,
	entityDetailHref,
	entityIcon,
	entityLabel,
} from "~/features/admin/shell/entity-icons";
import { cn } from "~/lib/utils";

const sizeClasses = {
	sm: "gap-1 text-xs [&_svg]:size-3",
	default: "gap-1.5 text-[0.8125rem] [&_svg]:size-3.5",
};

/**
 * How a record is named everywhere: its entity's icon and its code. One neutral
 * colour for every entity — colour is left to status and to actions.
 *
 * With `onOpen` it opens the detail in place; otherwise it links to the
 * record's own screen. Without either an id or `onOpen` it is plain text.
 */
export function EntityRef({
	entity,
	code,
	id,
	onOpen,
	size = "default",
	className,
}: {
	entity: AdminEntity;
	code: string;
	id?: number;
	onOpen?: () => void;
	size?: keyof typeof sizeClasses;
	className?: string;
}) {
	const Icon = entityIcon[entity];
	const title = `${entityLabel[entity]} ${code}`;
	const classes = cn(
		"inline-flex min-w-0 max-w-full items-center rounded-md font-medium font-mono text-foreground leading-tight",
		sizeClasses[size],
		className,
	);
	const interactive =
		"underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50";
	const content = (
		<>
			<Icon aria-hidden className="shrink-0 text-muted-foreground" />
			<span className="truncate">{code}</span>
		</>
	);

	if (onOpen) {
		return (
			<button
				className={cn(classes, interactive, "cursor-pointer text-left")}
				onClick={(event) => {
					// A reference often sits inside a clickable row.
					event.stopPropagation();
					onOpen();
				}}
				title={title}
				type="button"
			>
				{content}
			</button>
		);
	}

	if (id !== undefined) {
		return (
			<Link
				className={cn(classes, interactive)}
				href={entityDetailHref(entity, id)}
				onClick={(event) => event.stopPropagation()}
				title={title}
			>
				{content}
			</Link>
		);
	}

	return (
		<span className={classes} title={title}>
			{content}
		</span>
	);
}
