import { cn } from '@/lib/utils'

interface DataTableProps {
  children: React.ReactNode
  className?: string
}

export default function DataTable({ children, className }: DataTableProps) {
  return (
    <div className={cn('glass-surface overflow-hidden !p-0', className)}>
      <div className="overflow-x-auto">{children}</div>
    </div>
  )
}

export function TableHead({ children, className }: DataTableProps) {
  return (
    <thead className={cn('border-b border-white/[0.06]', className)}>
      {children}
    </thead>
  )
}

export function TableHeadCell({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <th
      className={cn(
        'text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-4 py-3',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function TableBody({ children, className }: DataTableProps) {
  return (
    <tbody className={cn('divide-y divide-white/[0.04]', className)}>
      {children}
    </tbody>
  )
}

export function TableRow({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <tr
      className={cn(
        'transition-colors duration-100 hover:bg-white/[0.03]',
        className,
      )}
    >
      {children}
    </tr>
  )
}

export function TableCell({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <td className={cn('px-4 py-3 text-sm', className)}>{children}</td>
}
