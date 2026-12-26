/** Applies the saved colour scheme before first paint so there is no flash. */
export function ThemeScript() {
  const code = `(function(){try{
    var p = JSON.parse(localStorage.getItem('dhis-educloud:prefs:v1')||'{}');
    var t = p.theme || 'system';
    var dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  }catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
