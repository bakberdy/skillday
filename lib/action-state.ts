export type ActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
};

export const initialActionState: ActionState = {};

export function actionError(
  error: string,
  fieldErrors?: Record<string, string>,
): ActionState {
  return { error, fieldErrors };
}

/** Turns a Postgres error raised by one of our functions into a readable message. */
export function dbMessage(error: { message: string } | null | undefined): string {
  if (!error) return "Something went wrong. Please try again.";
  if (error.message.includes("duplicate key")) {
    return "You have already done this.";
  }
  if (error.message.includes("row-level security")) {
    return "You are not allowed to do that.";
  }
  return error.message;
}
