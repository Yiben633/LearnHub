export function SkipLink() {
  return (
    <a
      className="sr-only focus:not-sr-only focus:absolute focus:z-[70] focus:m-2 focus:rounded-md focus:bg-background focus:p-3 focus:outline-2 focus:outline-ring"
      href="#main-content"
      onClick={(event) => {
        const main = document.getElementById('main-content');
        if (
          !main ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey
        )
          return;
        event.preventDefault();
        main.focus();
      }}
    >
      Chuyển đến nội dung
    </a>
  );
}
