"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type PlaygroundError = Readonly<{
  message: string;
  line?: number;
  column?: number;
}>;

export type PlaygroundOutputProps = Readonly<{
  latex: string;
  ast: string;
  error: PlaygroundError | null;
  onJumpToError: (() => void) | null;
}>;

export function PlaygroundOutput({ latex, ast, error, onJumpToError }: PlaygroundOutputProps) {
  return (
    <Tabs defaultValue="latex" asChild>
      <Card>
        <CardContent
          className={cn(
            /* spacing */ "px-4",
            /* spacing */ "pt-4",
            /* spacing */ "pb-4",
            /* layout */ "space-y-3"
          )}
        >
          <TabsList
            className={cn(
              /* color */ "text-muted-foreground",
              /* layout */ "inline-flex",
              /* layout */ "items-center",
              /* sizing */ "h-9",
              /* sizing */ "w-fit",
              /* bg */ "bg-muted/50",
              /* border */ "border",
              /* border */ "border-border/60",
              /* shape */ "rounded-lg",
              /* spacing */ "p-1",
              /* layout */ "justify-start",
              /* spacing */ "gap-1"
            )}
          >
            <TabsTrigger
              value="latex"
              className={cn(
                /* sizing */ "h-7",
                /* spacing */ "px-3",
                /* border */ "rounded-md",
                /* typography */ "text-xs",
                /* typography */ "font-medium",
                /* state */ "data-[state=active]:bg-background",
                /* state */ "data-[state=active]:text-foreground",
                /* state */ "data-[state=active]:shadow-sm",
                /* state */ "data-[state=inactive]:text-muted-foreground"
              )}
            >
              LaTeX
            </TabsTrigger>
            <TabsTrigger
              value="ast"
              className={cn(
                /* sizing */ "h-7",
                /* spacing */ "px-3",
                /* border */ "rounded-md",
                /* typography */ "text-xs",
                /* typography */ "font-medium",
                /* state */ "data-[state=active]:bg-background",
                /* state */ "data-[state=active]:text-foreground",
                /* state */ "data-[state=active]:shadow-sm",
                /* state */ "data-[state=inactive]:text-muted-foreground"
              )}
            >
              AST
            </TabsTrigger>
          </TabsList>

          {error ? (
            <div
              className={cn(
                /* spacing */ "p-4",
                /* bg */ "bg-destructive/10",
                /* border */ "border",
                /* border */ "border-destructive/30",
                /* shape */ "rounded-lg",
                /* layout */ "space-y-2"
              )}
            >
              <p className={cn(/* typography */ "text-sm", /* typography */ "font-mono", /* color */ "text-destructive")}>
                {error.message}
              </p>
              {(typeof error.line === "number" || typeof error.column === "number") && (
                <p className={cn(/* typography */ "text-xs", /* color */ "text-muted-foreground")}>
                  {typeof error.line === "number" ? `line ${error.line}` : ""}{" "}
                  {typeof error.column === "number" ? `col ${error.column}` : ""}
                </p>
              )}
              {onJumpToError && (
                <Button variant="outline" size="sm" onClick={onJumpToError}>
                  에러로 이동
                </Button>
              )}
            </div>
          ) : (
            <>
              <TabsContent asChild value="latex">
                <pre
                  className={cn(
                    /* typography */ "text-sm",
                    /* typography */ "font-mono",
                    /* color */ "text-foreground",
                    /* whitespace */ "whitespace-pre-wrap",
                    /* spacing */ "p-4",
                    /* bg */ "bg-muted/50",
                    /* shape */ "rounded-lg"
                  )}
                >
                  {latex}
                </pre>
              </TabsContent>

              <TabsContent asChild value="ast">
                <pre
                  className={cn(
                    /* typography */ "text-sm",
                    /* typography */ "font-mono",
                    /* color */ "text-foreground",
                    /* whitespace */ "whitespace-pre-wrap",
                    /* spacing */ "p-4",
                    /* bg */ "bg-muted/50",
                    /* shape */ "rounded-lg",
                    /* layout */ "overflow-auto",
                    /* sizing */ "max-h-[520px]"
                  )}
                >
                  {ast}
                </pre>
              </TabsContent>
            </>
          )}
        </CardContent>
      </Card>
    </Tabs>
  );
}


