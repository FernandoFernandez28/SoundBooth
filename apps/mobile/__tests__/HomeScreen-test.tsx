import { render } from "@testing-library/react-native";
import Index from "../app/(tabs)/index";
describe("<Index />", () => {
  test("Index screen renders", () => {
    const { getByText } = render(<Index />);
    getByText("Playback");
  });

  test("Expect Index screen to render correctly", () => {
    const tree = render(<Index />);
    expect(tree).toMatchSnapshot();
  });
});
