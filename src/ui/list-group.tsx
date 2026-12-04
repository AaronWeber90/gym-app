import type { JSX } from "@solidjs/web";

type WorkoutListProps = {
	children: JSX.Element;
};

export const ListGroup = (props: WorkoutListProps) => (
	<ul class="list bg-base-100 rounded-box shadow-md divide-y divide-base-300">
		{props.children}
	</ul>
);
