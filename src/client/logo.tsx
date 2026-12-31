export function Mark() {
  return <svg viewBox="0 0 32 32" aria-hidden="true" className="mark"><path d="M9 3V27M9 17Q22 13 23 20V27" fill="none" stroke="currentColor" strokeWidth="5.4" strokeLinecap="round" strokeLinejoin="round" /><circle className="ball" cx="9" cy="27.4" r="4.2" /><circle className="ball" cx="23" cy="27.4" r="4.2" /></svg>;
}
export const Logo = () => <span className="logo"><Mark /><span>chairstand</span></span>;
