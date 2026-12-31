// The page is readable the moment it arrives: no fade that waits for the
// scripts to load.
export default function Template({ children }) {
  return <main>{children}</main>;
}
