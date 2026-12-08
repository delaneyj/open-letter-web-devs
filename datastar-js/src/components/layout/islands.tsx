// The Remix demo's AuthBlock (app/actions/public/shell-islands.tsx) as a server-rendered Kita
// component with Datastar behaviour. The other shell islands are inlined in document.tsx.

/**
 * Login/signup block. Datastar posts the form; tuned's /auth routes answer with SSE patches
 * (error text into #<prefix>-<mode>-error + $_<prefix>AuthError, or navigation on success).
 */
export function AuthBlock({ prefix, title, returnTo }: { prefix: string; title: string; returnTo: string }): JSX.Element {
  const mode = `$_${prefix}AuthMode`;
  const err = `$_${prefix}AuthError`;
  const pending = `$_${prefix}AuthPending`;
  const errorId = `'${prefix}-' + ${mode} + '-error'`;
  return (
    <div class="login-block" {...{ [`data-signals:_${prefix}-auth-mode`]: "'login'", [`data-signals:_${prefix}-auth-error`]: "false" }}>
      <p class="auth-title" id={`${prefix}-auth-title`} data-text={`${mode} === 'login' ? '${title}' : 'Create account'`}>
        {title}
      </p>
      <form
        method="post"
        action="/auth/login"
        class="auth-form"
        aria-labelledby={`${prefix}-auth-title`}
        data-attr:action={`${mode} === 'login' ? '/auth/login' : '/auth/signup'`}
        data-on:submit__prevent={`${err} = false; @post(${mode} === 'login' ? '/auth/login?formPrefix=${prefix}' : '/auth/signup?formPrefix=${prefix}', {contentType: 'form'})`}
        {...{ [`data-indicator:_${prefix}-auth-pending`]: "" }}
      >
        <input type="hidden" name="returnTo" value={returnTo} />
        <div class="field">
          <label for={`${prefix}-username`}>Username</label>
          <input
            id={`${prefix}-username`}
            type="text"
            name="username"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            enterkeyhint="next"
            required
            minlength="2"
            maxlength="50"
            aria-invalid="false"
            data-attr:aria-invalid={`${err} ? 'true' : 'false'`}
            data-attr:aria-describedby={`${err} ? ${errorId} : false`}
          />
        </div>
        <div class="field">
          <label for={`${prefix}-password`}>Password</label>
          <input
            id={`${prefix}-password`}
            type="password"
            name="password"
            autocomplete="current-password"
            enterkeyhint="done"
            required
            minlength="1"
            maxlength="100"
            aria-invalid="false"
            data-attr:autocomplete={`${mode} === 'login' ? 'current-password' : 'new-password'`}
            data-attr:minlength={`${mode} === 'signup' ? '8' : '1'`}
            data-attr:aria-invalid={`${err} ? 'true' : 'false'`}
            data-attr:aria-describedby={`${err} ? ${errorId} : false`}
          />
        </div>
        <div id={`${prefix}-login-error`} class="form-error" role="alert" data-attr:id={errorId}></div>
        <button
          type="submit"
          class="btn-primary"
          data-attr:disabled={pending}
          data-text={`${pending} ? 'Working…' : ${mode} === 'login' ? 'Log in' : 'Create account'`}
        >
          Log in
        </button>
      </form>
      <button
        type="button"
        class="auth-switch"
        data-on:click={`${mode} = ${mode} === 'login' ? 'signup' : 'login'; ${err} = false; el.closest('.login-block').querySelector('.form-error').textContent = ''`}
        data-text={`${mode} === 'login' ? 'Create a new account' : 'Already have an account? Log in'`}
      >
        Create a new account
      </button>
    </div>
  );
}
