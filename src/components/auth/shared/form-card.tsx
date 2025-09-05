import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

import Link from 'next/link'
import React from 'react'
interface iprops {
    title:string,
    desc:string,
    children:React.ReactNode,
    footer_label:string,
    footer_href:string
}
const FormCard = ({title,desc,children,footer_label,footer_href}:iprops) => {
  return (
   <Card className='w-full max-w-[450px]'>
          <CardHeader>
        <CardTitle>
            {title}
        </CardTitle>
        <CardDescription>
            {desc}
        </CardDescription>
    </CardHeader>
    <CardContent>
    {children}
    </CardContent>
    <CardFooter>
        <Link href={footer_href}
        className='text-xs text-muted-foreground hover:underline'
        >
        {footer_label}
        </Link>
    </CardFooter>
   </Card>
  )
}

export default FormCard