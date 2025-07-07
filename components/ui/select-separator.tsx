"use client"

import * as React from "react"
import { Separator } from "@/components/ui/separator"

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof Separator>,
  React.ComponentPropsWithoutRef<typeof Separator>
>(({ className, ...props }, ref) => <Separator ref={ref} className="my-1" {...props} />)
SelectSeparator.displayName = "SelectSeparator"

export { SelectSeparator }
