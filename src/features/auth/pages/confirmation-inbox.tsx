export function ConfirmationInbox() {
  const backend = __LEARNHUB_SUPABASE_CONFIG__?.url;
  const gmail = __LEARNHUB_AUTH_GMAIL_INBOX_ENABLED__;
  if (
    !gmail &&
    (!import.meta.env.DEV ||
      !backend ||
      !['http://127.0.0.1:54321', 'http://localhost:54321'].includes(
        new URL(backend).origin,
      ))
  ) {
    return null;
  }

  return (
    <p className="text-sm text-muted-foreground">
      {gmail
        ? 'Kiểm tra thư xác nhận trong '
        : 'Bản local nhận thư xác nhận tại '}
      <a
        className="focus-ring rounded-sm font-medium text-primary underline underline-offset-4"
        href={gmail ? 'https://mail.google.com/' : 'http://127.0.0.1:54324/'}
        target="_blank"
        rel="noreferrer"
      >
        {gmail ? 'Gmail' : 'Hộp thư Mailpit'}
      </a>
      .
    </p>
  );
}
