import { render, type RenderResult } from "pele";
import { useId } from "react";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";

function svgIdPrefix(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, "");
  return cleaned || "mermaid";
}

function getMermaidSvg(
  chart: string,
  idPrefix: string
): { wide: RenderResult; narrow: RenderResult } | { error: Error } {
  try {
    const wide = render(chart, { idPrefix });
    const narrow = render(chart, {
      idPrefix: `${idPrefix}narrow`,
      maxWidth: 320,
    });
    return { wide, narrow };
  } catch (error) {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }
}

export function Mermaid({ chart }: { chart: string }) {
  const result = getMermaidSvg(chart, svgIdPrefix(useId()));

  if ("error" in result) {
    console.error("Failed to render Mermaid diagram:", result.error);
    return (
      <CodeBlock title={`Mermaid Error: ${result.error.message}`}>
        <Pre>{chart}</Pre>
      </CodeBlock>
    );
  }

  const { wide, narrow } = result;

  if (narrow.width >= wide.width) {
    return (
      <div
        className="flex justify-center overflow-x-auto [&_svg]:max-w-full [&_svg]:h-auto"
        dangerouslySetInnerHTML={{ __html: wide.svg }}
      />
    );
  }

  return (
    <div className="@container flex justify-center overflow-x-auto [&_svg]:max-w-full [&_svg]:h-auto">
      <div
        className="@max-[600px]:hidden"
        dangerouslySetInnerHTML={{ __html: wide.svg }}
      />
      <div
        className="@min-[600px]:hidden"
        dangerouslySetInnerHTML={{ __html: narrow.svg }}
      />
    </div>
  );
}

export function MermaidPreview({ chart }: { chart: string }) {
  return (
    <Tabs items={["Source", "Rendered"]}>
      <Tab value="Source">
        <DynamicCodeBlock
          lang="mermaid"
          code={`\`\`\`mermaid\n${chart.trim()}\n\`\`\``}
        />
      </Tab>
      <Tab value="Rendered">
        <Mermaid chart={chart} />
      </Tab>
    </Tabs>
  );
}
