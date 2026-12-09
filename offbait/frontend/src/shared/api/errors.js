/** Same shape as the server's errors: what happened, why, and what to do. */
export class ApiError extends Error {
  constructor({ code, message, reason, action, fields, request_id: requestId }, status = 0) {
    super(message)
    Object.assign(this, { code, reason, action, fields: fields ?? {}, requestId, status })
  }
}

const CLIENT_ERRORS = {
  OFFLINE: ["You're offline.", "Your device isn't connected to the internet.", 'Check your connection and try again.'],
  TIMEOUT: ['That took too long.', "The server didn't answer in time.", 'Try again in a moment.'],
  SERVER_UNREACHABLE: ["We can't reach the store.", 'The server is down or restarting.', 'Try again in a minute.'],
  DECRYPT_FAILED: ["We couldn't read the reply securely.", 'It was damaged or changed on the way.', 'Reload the page.'],
  INSECURE_CONTEXT: ['This connection is not secure.', 'Your browser only allows encryption over HTTPS (or localhost).', 'Open the site using https://'],
  UNEXPECTED: ['Something went wrong.', 'The page hit an unexpected problem.', 'Reload the page and try again.'],
}

export function clientError(code, status) {
  const [message, reason, action] = CLIENT_ERRORS[code]
  return new ApiError({ code, message, reason, action }, status)
}

export function toApiError(error) {
  if (error instanceof ApiError) return error
  console.error(error)
  return clientError('UNEXPECTED')
}
