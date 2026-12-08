import { person } from "../config/card.ts";

export function Profile() {
  return (
    <section className="profile" aria-label="Managing Director">
      <h1>{person.fullName}</h1>
      <p className="profile-title">{person.title}</p>
      <p className="profile-org">{person.company}</p>
    </section>
  );
}
