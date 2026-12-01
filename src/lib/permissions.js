import { userById } from '@/data/users'

export class PermissionError extends Error {
  name = 'PermissionError'
}

const firstName = (id) => userById[id]?.name.split(' ')[0]

export const can = {
  deleteTask: (user, task) => Boolean(user && task && task.reporterId === user.id),
  attachFile: (user, task) => Boolean(user && task && task.assigneeId === user.id),
  removeAttachment: (user, attachment) => Boolean(user && attachment && attachment.uploadedBy === user.id),
}

export const denyReason = {
  deleteTask: (task) => `Only the ticket creator${firstName(task.reporterId) ? ` (${firstName(task.reporterId)})` : ''} can delete this ticket.`,
  attachFile: (task) =>
    task.assigneeId
      ? `Only the assignee (${firstName(task.assigneeId)}) can attach files.`
      : 'Assign this ticket before attaching files.',
  removeAttachment: (attachment) => `Only ${firstName(attachment.uploadedBy) ?? 'the uploader'} can remove this file.`,
}

/** Throws a PermissionError when the action is not allowed. */
export function assertCan(action, user, subject) {
  if (!can[action](user, subject)) throw new PermissionError(denyReason[action](subject))
}
