import Script from "next/script"

export default async function LoginForm() {
  return (
    <>
      <Script src='https://accounts.google.com/gsi/client' strategy="lazyOnload" />
      <div id="g_id_onload"
        data-client_id={process.env.GOOGLE_OAUTH_CLIENT_ID}
        data-login_uri="/oauth/google/callback"
        data-auto_prompt="false"
      />
      <div className="g_id_signin"
        data-type="standard"
        data-size="large"
        data-theme="outline"
        data-text="sign_in_with"
        data-shape="rectangular"
        data-logo_alignment="left"
      />
    </>
  )
}