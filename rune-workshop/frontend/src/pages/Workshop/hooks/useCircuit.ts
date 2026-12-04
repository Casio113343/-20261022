import { useEffect, useState } from "react";
import { getHint } from "../../../apis/runes/GetHintMessage";
import { runCircuit } from "../../../apis/runes/RunCircuitMessage";
import { canReach, elementName, samePort, wireKey } from "../functions/circuit";
import type { Circuit, Hint, Level, PlayResult, Port, Wire } from "../objects/Workshop";

type Work =
  | { kind: "idle"; message?: string }
  | { kind: "running" }
  | { kind: "hinting" }
  | { kind: "hint"; hint: Hint; detailed: boolean }
  | { kind: "result"; result: PlayResult; visible: number }
  | { kind: "error"; message: string };

const emptyCircuit: Circuit = { wires: [], splits: {} };

export function useCircuit(level: Level, onClear: () => void) {
  const [placed, setPlaced] = useState<readonly string[]>([]);
  const [circuit, setCircuit] = useState<Circuit>(emptyCircuit);
  const [selected, setSelected] = useState<Port>();
  const [work, setWork] = useState<Work>({ kind: "idle" });

  useEffect(() => {
    if (work.kind !== "result" || work.visible >= work.result.flows.length) return;
    const timer = window.setTimeout(() => setWork({ ...work, visible: work.visible + 1 }), 320);
    return () => window.clearTimeout(timer);
  }, [work]);

  const busy = work.kind === "running" || work.kind === "hinting";
  const result = work.kind === "result" ? work.result : undefined;
  const playbackDone = work.kind === "result" && work.visible >= work.result.flows.length;
  const flows = work.kind === "result" ? work.result.flows.slice(0, work.visible) : [];

  function toggle(node: string) {
    const alreadyPlaced = placed.includes(node);
    setPlaced(alreadyPlaced ? placed.filter((id) => id !== node) : [...placed, node]);
    if (alreadyPlaced) {
      setCircuit({ ...circuit, wires: circuit.wires.filter((wire) => wire.from.node !== node && wire.to.node !== node) });
    }
    setSelected(undefined);
    setWork({ kind: "idle" });
  }

  function connect(to: Port) {
    if (!selected) {
      setWork({ kind: "error", message: "请先选择一个输出端口。" });
      return;
    }
    const output = level.nodes.find((item) => item.id === selected.node)?.outputs[selected.index];
    const input = level.nodes.find((item) => item.id === to.node)?.inputs[to.index];
    const message = output && input && output !== input
      ? `该端口需要${elementName[input]}，当前输出为${elementName[output]}。`
      : circuit.wires.some((wire) => samePort(wire.to, to) || samePort(wire.from, selected))
        ? "端口已占用。可以先在连线列表中拆除原线路。"
        : canReach(circuit.wires, to.node, selected.node)
          ? "这条线路会形成回路。"
          : undefined;
    if (message) {
      setWork({ kind: "error", message });
      return;
    }
    setCircuit({ ...circuit, wires: [...circuit.wires, { from: selected, to }] });
    setSelected(undefined);
    setWork({ kind: "idle" });
  }

  function remove(wire: Wire) {
    setCircuit({ ...circuit, wires: circuit.wires.filter((item) => wireKey(item) !== wireKey(wire)) });
    setWork({ kind: "idle" });
  }

  function adjust(id: string, amount: number) {
    setCircuit({ ...circuit, splits: { ...circuit.splits, [id]: amount } });
    setWork({ kind: "idle" });
  }

  function reset() {
    setPlaced([]);
    setCircuit(emptyCircuit);
    setSelected(undefined);
    setWork({ kind: "idle" });
  }

  async function run() {
    setSelected(undefined);
    setWork({ kind: "running" });
    try {
      const next = await runCircuit(level.id, circuit);
      if (next.status === "cleared") onClear();
      setWork({ kind: "result", result: next, visible: 0 });
    } catch (error) {
      setWork({ kind: "error", message: error instanceof Error ? error.message : "运行失败，请重试。" });
    }
  }

  async function hint(detailed: boolean) {
    setWork({ kind: "hinting" });
    try {
      setWork({ kind: "hint", hint: await getHint(level.id, circuit, detailed), detailed });
    } catch (error) {
      setWork({ kind: "error", message: error instanceof Error ? error.message : "提示暂不可用。" });
    }
  }

  function apply(solution: Circuit) {
    const used = solution.wires.flatMap((wire) => [wire.from.node, wire.to.node]);
    setPlaced(level.nodes.filter((node) => !node.fixed && used.includes(node.id)).map((node) => node.id));
    setCircuit(solution);
    setSelected(undefined);
    setWork({ kind: "idle", message: "方案已载入。运行线路查看结果。" });
  }

  return { placed, circuit, selected, setSelected, work, busy, result, playbackDone, flows, toggle, connect, remove, adjust, reset, run, hint, apply };
}
