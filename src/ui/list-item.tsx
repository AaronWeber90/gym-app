import { useHref } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";

type ListItemProps = {
	href: string;
	icon: JSX.Element;
	title: JSX.Element;
	subtitle: JSX.Element;
};

export const ListItem: Component<ListItemProps> = (props) => {
	const href = useHref(() => props.href);
	return (
		<a href={href()}>
			<li class="flex items-center justify-between p-3 hover:bg-base-200 transition">
				<div class="flex items-center gap-3">
					{props.icon}
					<div>
						<div class="font-medium">{props.title}</div>
						<div class="flex items-center gap-2 text-xs font-semibold opacity-60">
							{props.subtitle}
						</div>
					</div>
				</div>
			</li>
		</a>
	);
};
