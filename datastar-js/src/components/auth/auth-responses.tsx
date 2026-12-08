// Markup the /auth routes answer with.

/** After a successful Datastar login or signup: appended to <body>, navigates on init. */
export function AuthNav({ formPrefix, path }: { formPrefix: string; path: string }): JSX.Element {
  return <div id={`${formPrefix}-auth-nav`} hidden data-init={`window.location.assign(${JSON.stringify(path)})`}></div>;
}

/** No-JavaScript fallback for a failed form POST. */
export function AuthErrorPage({ message }: { message: string }): JSX.Element {
  return (
    "<!doctype html>" +
    (
      <html lang="en">
        <body>
          <p safe>{message}</p>
          <a href="/">Back</a>
        </body>
      </html>
    )
  );
}
