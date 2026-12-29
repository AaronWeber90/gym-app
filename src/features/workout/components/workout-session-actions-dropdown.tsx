import { ConfirmDeleteButton } from "../../../ui/confirm-delete-button";
import { Dropdown } from "../../../ui/dropdown";
import { KebabMenuIcon } from "../../../ui/icons/kebab-menu";

type WorkoutSessionActionsDropdownProps = {
	onEdit: () => void;
	onDelete: () => void | Promise<void>;
	openOnMount: boolean;
};

export const WorkoutSessionActionsDropdown = (
	props: WorkoutSessionActionsDropdownProps,
) => (
	<Dropdown
		triggerAriaLabel="Trainingseinheit-Aktionen"
		triggerIcon={<KebabMenuIcon />}
		openOnMount={props.openOnMount}
	>
		<li>
			<button type="button" onClick={props.onEdit}>
				Bearbeiten
			</button>
		</li>
		<li>
			<ConfirmDeleteButton
				ariaLabel="Trainingseinheit löschen"
				dialogTitle="Trainingseinheit löschen?"
				dialogMessage="Die Trainingseinheit wird dauerhaft gelöscht."
				confirmLabel="Löschen"
				onConfirm={props.onDelete}
				triggerContent="Löschen"
				triggerAsMenuItem
			/>
		</li>
	</Dropdown>
);
