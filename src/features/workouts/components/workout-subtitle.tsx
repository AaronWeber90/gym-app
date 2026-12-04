import { type Component, Show } from "solid-js";
import { Badge } from "../../../ui/badge";
import { formatDate } from "../../../utils/format-date";

type WorkoutSubtitleProps = {
	lastTrainedAt: string | null;
};

const isToday = (iso: string) =>
	new Date(iso).toDateString() === new Date().toDateString();

export const WorkoutSubtitle: Component<WorkoutSubtitleProps> = (props) => (
	<Show when={props.lastTrainedAt} fallback={<>Noch nicht trainiert</>}>
		{(lastTrainedAt) => (
			<Show
				when={isToday(lastTrainedAt())}
				fallback={<>Zuletzt trainiert: {formatDate(lastTrainedAt())}</>}
			>
				Zuletzt trainiert{" "}
				<Badge variant="neutral" size="sm">
					Heute
				</Badge>
			</Show>
		)}
	</Show>
);
