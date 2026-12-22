import { fireEvent, render, screen } from "@testing-library/react";
import { TryGame } from "@/arcade/ui/TryGame";
import { GameCover } from "@/design-system/GameCover";

const challenges = [
  ["memory-matrix", "Circle", "Square"],
  ["logic-grid", "Femi", "Kemi"],
  ["bias-detective", "Anchoring", "Confirmation bias"],
  ["the-dilemma", "Take it all", "Agree on turns"],
  ["the-governor", "10 in reserve", "A gap of 10"],
] as const;

it.each(challenges)("gives feedback and resets the %s example without saving a session", (id, wrong, right)=>{
  const count=localStorage.length;
  render(<TryGame game={id} name={id}/>);
  fireEvent.click(screen.getByLabelText("Try an example of "+id));
  if(id==="memory-matrix") fireEvent.click(screen.getByText("Hide symbols"));
  fireEvent.click(screen.getByText(wrong));
  expect(screen.getByRole("status")).toHaveTextContent("Take another look");
  fireEvent.click(screen.getByText(right));
  expect(screen.getByRole("status")).toHaveTextContent("Correct.");
  fireEvent.click(screen.getByText("Try again"));
  expect(screen.queryByText("Correct.")).toBeNull();
  expect(localStorage.length).toBe(count);
});

it("gives each cover a unique pattern ID even when a game appears twice",()=>{
  const {container}=render(<><GameCover game="logic-grid"/><GameCover game="logic-grid"/></>);
  const patterns=container.querySelectorAll("pattern");
  expect(patterns).toHaveLength(2);
  expect(patterns[0].id).not.toBe(patterns[1].id);
});
