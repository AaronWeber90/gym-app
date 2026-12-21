import { useHref } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";

type ListItemProps = {
	href: string;
	icon: JSX.Element;
	title: JSX.Element;
	subtitle: JSX.Element;
	actions?: JSX.Element;
};

export const ListItem: Component<ListItemProps> = (props) => {
	const href = useHref(() => props.href);
	return (
		<li class="flex items-center justify-between p-3 hover:bg-base-200 transition">
			<a class="flex items-center gap-3 flex-1 min-w-0" href={href()}>
				{props.icon}
				<div>
					<div class="font-medium">{props.title}</div>
					<div class="flex items-center gap-2 text-xs font-semibold opacity-60">
						{props.subtitle}
					</div>
				</div>
			</a>
			{props.actions}
		</li>
	);
};
