import { dataClient, type SessionData } from "@api";
import { createEffect, createSignal, Show } from "solid-js";
import { Button } from "../../../ui/button";
import { Input } from "../../../ui/input";
import {
	combineDateAndTime,
	toDateInputValue,
	toTimeInputValue,
} from "../../../utils/date-time-input";

type EditSessionDateTimeModalProps = {
	workoutId: string;
	session: SessionData | null;
	onClose: () => void;
	onSaved: () => void | Promise<void>;
};

type SessionDateTimeFieldsProps = {
	date: string;
	time: string;
	onDateInput: (value: string) => void;
	onTimeInput: (value: string) => void;
};

const SessionDateTimeFields = (props: SessionDateTimeFieldsProps) => (
	<>
		<Input
			type="date"
			label="Datum"
			required
			value={props.date}
			onInput={(event) => props.onDateInput(event.currentTarget.value)}
		/>
		<Input
			type="time"
			label="Uhrzeit"
			required
			value={props.time}
			onInput={(event) => props.onTimeInput(event.currentTarget.value)}
		/>
	</>
);

type SessionModalActionsProps = {
	isSubmitting: boolean;
	hasDateTime: boolean;
	onClose: () => void;
};

const SessionModalActions = (props: SessionModalActionsProps) => (
	<div class="modal-action">
		<Button
			variant="ghost"
			onClick={props.onClose}
			disabled={props.isSubmitting}
		>
			Abbrechen
		</Button>
		<Button
			type="submit"
			variant="primary"
			disabled={props.isSubmitting || !props.hasDateTime}
		>
			{props.isSubmitting ? "Speichere…" : "Speichern"}
		</Button>
	</div>
);

export const EditSessionDateTimeModal = (
	props: EditSessionDateTimeModalProps,
) => {
	const [date, setDate] = createSignal("");
	const [time, setTime] = createSignal("");
	const [isSubmitting, setIsSubmitting] = createSignal(false);
	const [error, setError] = createSignal("");

	createEffect(
		() =>
			props.session
				? {
						date: toDateInputValue(props.session.date),
						time: toTimeInputValue(props.session.date),
					}
				: null,
		(defaults) => {
			if (!defaults) {
				return;
			}
			setDate(defaults.date);
			setTime(defaults.time);
			setError("");
		},
	);

	const handleSubmit = async (event: SubmitEvent) => {
		event.preventDefault();
		const session = props.session;
		if (!(session && date() && time())) {
			return;
		}

		setIsSubmitting(true);
		setError("");
		try {
			await dataClient.saveSession(props.workoutId, session.id, {
				...session,
				date: combineDateAndTime(date(), time()),
			});
			await props.onSaved();
			props.onClose();
		} catch (err) {
			console.error("Failed to update workout session date:", err);
			setError("Die Trainingseinheit konnte nicht gespeichert werden.");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<dialog class="modal" open={Boolean(props.session)}>
			<div class="modal-box">
				<h2 class="font-bold text-lg mb-4">Trainingseinheit bearbeiten</h2>
				<form class="flex flex-col gap-4" onSubmit={handleSubmit}>
					<SessionDateTimeFields
						date={date()}
						time={time()}
						onDateInput={setDate}
						onTimeInput={setTime}
					/>
					<Show when={error()}>
						<p class="text-error text-sm" role="alert">
							{error()}
						</p>
					</Show>
					<SessionModalActions
						isSubmitting={isSubmitting()}
						hasDateTime={Boolean(date() && time())}
						onClose={props.onClose}
					/>
				</form>
			</div>
		</dialog>
	);
};
