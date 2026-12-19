import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SectionWhyChooseGlobal from "../section-why-choose-global";
import { ServiceQueryProvider } from "../../../../../context/ServiceQueryContext";
import { TARGET_REGIONS } from "../../../../../globals/servicesCatalog";

jest.mock("../../../../../hooks/useGsapReveal", () => ({
  useGsapReveal: () => {},
}));

function renderGlobalSection() {
  return render(
    <ServiceQueryProvider>
      <MemoryRouter>
        <SectionWhyChooseGlobal />
      </MemoryRouter>
    </ServiceQueryProvider>
  );
}

describe("SectionWhyChooseGlobal (Engineered for Global Enterprises)", () => {
  test("renders preserved heading, supporting text, 6 country cards with separate images, and 2 feature cards", () => {
    renderGlobalSection();

    expect(
      screen.getByRole("heading", { name: /Engineered for Global Enterprises/i })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /Global Delivery Across USA, UK, UAE, Qatar, Canada & Australia/i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Unified Technology & Business Stack/i)
    ).toBeInTheDocument();

    const imageSrcs = new Set();
    TARGET_REGIONS.forEach((region) => {
      const cardBtn = screen.getByRole("button", {
        name: new RegExp(`View ${region.headline} enterprise services`, "i"),
      });
      expect(cardBtn).toBeInTheDocument();

      const img = cardBtn.querySelector("img");
      expect(img).toBeInTheDocument();
      expect(img.getAttribute("alt")).toBe(region.alt);
      imageSrcs.add(img.getAttribute("src"));
    });

    expect(imageSrcs.size).toBe(TARGET_REGIONS.length);
  });

  test("each country card opens its corresponding popup with correct content and closes on button, backdrop, and Escape", () => {
    renderGlobalSection();

    TARGET_REGIONS.forEach((region) => {
      const cardBtn = screen.getByRole("button", {
        name: new RegExp(`View ${region.headline} enterprise services`, "i"),
      });
      fireEvent.click(cardBtn);

      const dialog = screen.getByRole("dialog");
      expect(dialog).toBeInTheDocument();
      expect(
        within(dialog).getByRole("heading", { name: region.headline })
      ).toBeInTheDocument();
      expect(dialog).toHaveTextContent(region.deliveryNote);

      region.services.forEach((srv) => {
        expect(
          within(dialog).getByRole("link", { name: srv.title })
        ).toHaveAttribute("href", srv.to);
      });

      const closeBtn = screen.getByRole("button", {
        name: /Close country details popup/i,
      });
      fireEvent.click(closeBtn);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Test Escape key close
    fireEvent.click(
      screen.getByRole("button", {
        name: /View USA – United States enterprise services/i,
      })
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Test outside backdrop click close
    fireEvent.click(
      screen.getByRole("button", {
        name: /View Qatar enterprise services/i,
      })
    );
    const dialog = screen.getByRole("dialog");
    fireEvent.click(dialog.parentElement);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
