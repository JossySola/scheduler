// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot, Root } from "react-dom/client";
import { SharedSelection } from "@heroui/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import HeaderModal from "../../../ui/v4/modal/header-modal";

vi.mock("next/navigation", () => ({ useParams: () => ({ lang: "en" }) }));

describe("HeaderModal", () => {
    let root: Root;
    let current: { interval: number, type: unknown };
    const triggerRefresh = vi.fn();

    function Wrapper ({ type, storedInterval }: { type: string, storedInterval: number }) {
        const [interval, setInterval] = useState<number>(storedInterval);
        const [headerType, setHeaderType] = useState<SharedSelection>(new Set([type]));
        current = { interval, type: Array.from(headerType)[0] };
        return <HeaderModal 
        table={{ options: { meta: { triggerRefresh } } } as any} 
        interval={interval} 
        setInterval={setInterval} 
        headerType={headerType} 
        setHeaderType={setHeaderType} />
    }
    const render = async (type: string, storedInterval: number) => {
        await act(async () => root.render(<Wrapper type={type} storedInterval={storedInterval} />));
    }
    const click = async (element: Element | null | undefined) => {
        await act(async () => (element as HTMLElement).click());
    }
    const closeButton = () => Array.from(document.querySelectorAll("[role=dialog] footer button")).at(-1);

    beforeEach(() => {
        vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
        triggerRefresh.mockClear();
        const container = document.body.appendChild(document.createElement("div"));
        root = createRoot(container);
    });
    afterEach(async () => {
        await act(async () => root.unmount());
        document.body.innerHTML = "";
        vi.unstubAllGlobals();
    });

    test.each([["time", 60], ["date", 7]])("Keeps the stored interval of %s headers", async (type, storedInterval) => {
        await render(type, storedInterval);
        expect(current).toEqual({ interval: storedInterval, type });
    });
    test("Refreshes the header cells when the settings are closed", async () => {
        await render("time", 60);
        await click(document.querySelector("button"));
        expect(triggerRefresh).not.toHaveBeenCalled();
        await click(closeButton());
        expect(triggerRefresh).toHaveBeenCalled();
        expect(current.interval).toBe(60);
    });
});
