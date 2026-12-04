import type { JSX } from "@solidjs/web";
import { createUniqueId, omit } from "solid-js";

type InputProps = Omit<
	JSX.InputHTMLAttributes<HTMLInputElement>,
	"label" | "type"
> & {
	label?: string;
	type: "date" | "text" | "number" | "search" | "time";
};

export const Input = (props: InputProps) => {
	const generatedId = createUniqueId();
	const inputProps = omit(props, "label", "type", "class", "id");
	const inputId = props.id ?? generatedId;

	const input = (
		<input
			{...inputProps}
			type={props.type}
			class={`input w-full ${props.class ?? ""}`.trim()}
			id={props.label ? inputId : props.id}
		/>
	);

	if (!props.label) {
		return input;
	}

	return (
		<div class="flex flex-col gap-1">
			<label class="label" for={inputId}>
				<span class="label-text">{props.label}</span>
			</label>
			{input}
		</div>
	);
};
