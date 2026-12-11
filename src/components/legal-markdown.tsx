import Markdown, { type Components } from "react-markdown";

import { cn } from "~/lib/utils";

/**
 * Element styles for a legal text: no typography plugin in the project, and
 * raw HTML in the body is not rendered (react-markdown skips it by default).
 */
const components: Components = {
	h1: ({ node: _node, ...props }) => (
		<h1 className="font-semibold text-xl" {...props} />
	),
	h2: ({ node: _node, ...props }) => (
		<h2 className="mt-2 font-semibold text-lg" {...props} />
	),
	h3: ({ node: _node, ...props }) => (
		<h3 className="mt-2 font-semibold" {...props} />
	),
	p: ({ node: _node, ...props }) => <p {...props} />,
	ol: ({ node: _node, ...props }) => (
		<ol className="flex list-decimal flex-col gap-3 pl-5" {...props} />
	),
	ul: ({ node: _node, ...props }) => (
		<ul className="flex list-disc flex-col gap-2 pl-5" {...props} />
	),
	li: ({ node: _node, ...props }) => (
		<li className="pl-1 [&>p+p]:mt-2" {...props} />
	),
	strong: ({ node: _node, ...props }) => (
		<strong className="font-semibold" {...props} />
	),
	a: ({ node: _node, ...props }) => (
		<a className="font-medium underline underline-offset-2" {...props} />
	),
};

export function LegalMarkdown({
	text,
	className,
}: {
	text: string;
	className?: string;
}) {
	return (
		<div className={cn("flex flex-col gap-4 text-sm/relaxed", className)}>
			<Markdown components={components}>{text}</Markdown>
		</div>
	);
}
