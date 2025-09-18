import * as React from "react"
import Svg, { Defs, FeColorMatrix, Filter, Image } from "react-native-svg"
function Jbl () {
  return (
  <Svg width={100} height={60} viewBox="0 0 100 60">
    <Defs>
            <Filter id="plomo">
              <FeColorMatrix
                type="matrix"
                values="0.5 0.5 0.5 0 0.2
                        0.5 0.5 0.5 0 0.2
                        0.5 0.5 0.5 0 0.2
                        0 0 0 1 0"
              />
            </Filter>
          </Defs>
    <Image
      width="100%"
      height="100%"
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARgAAACgBAMAAAAlTm4TAAAAG1BMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACUUeIgAAAACHRSTlMAPcCC6hCmZcT85+EAAANxSURBVHja7dvBTxpBFAbwN8iCx7Ux6tFiTTmunjhCjZbjNu2hR2zayNEmbeIRgcL82VXW+DErsG/ZeXFM3ndyRef9wr7NwFsgjUaj0Wg0Go1Go9FovMbsuYnpIc9HRDhcTuosgd9WzI51s8B0bJYxLdK2+YzPCKnhfyvG5KrQRgzyWQJDQ6fGnIux7yUwR06JLhtjbwUwdadCwsfMUv+Yptu/fIw99Y+J+haZUQnM2DMmq4zcMzBI4hvjdvBxKUzPP6ZhkdsiTKvVwsHMP8Zg9SmtxeAkmuHzn6feMYQOnnAw1MQT6R9zh/5lYdDyA/+YbxaLczBo+a5/DDbumIfZtU8Z+ccY9C8Lg+r33jEoNmdiGnIY9MAlE7Mjh8HGnYSAaWIxFsaIYbBxzygEDA2zpcPAZB3cDQOTLXcbBsZke3AYGOovtuxAMHcoxcCQFAYb9yAUTONxqVAwxtophYJ5qDfnYyJhzJG9pFCuJqrbJBxM08bhYKIrCgdD1yFh0m0wIwEMUvJl53FImEQGY/ZiPgbVRTAHfWs/sjF1vOkTwHzFMLXMe+2JBCbKqk1jFgbHl/4xWK3HwzSkZnpu7QLMfO8xh20Mrvxjoj5vJJJPjwQwTe6wyM00lsBg3Dkqg+mRBKbGnOm5uUhFMLtbYW5kMPUyGORC+DT9I5K+q8KfdnZLYcYpCU47bcLBIMckOO2csubApmMlN0rswuXuHUxTwQHjgIehjugrvbtyA8bvAvcOENPOOiaEcT2ROW+dxEQhDKWf8jYxRjGKWSScmd7bxQR1mnKYekiY3ZB6xisGxTxhMNlSjGIUoxjFKEYxr4sxinkNzDAkTGcdZrYasyOJOVr3CcZJOUyC+X91zOxFExUMi0bALI/h6lUwtdwNpAhjMsZHcIHp4vHtMU08z+5pGKzGDFHMwcxfPl7h2u7lPq0crxm9Ag8MnlljK2H2nQF81MaVvXooDSwwuJuwXw3zxflqzjtcLMCsypSAwYjd9KthcJaviQ5wFgow8zzGjv/SYdtWxNSw3Af8mBZgBsA4qYiJnHpo54JbPDIYaqyoFRdgTkkIQ39sPr9oM2ZCYhiTr9ijzZhxLIfJa25oM+YqJkEMmZ9YZfybCDlv5XOy/HittS4JbZ/DHxnl01lKIST7xqtGo9FoNBqNRqPRaDRh5j9bF91Z6VXTqwAAAABJRU5ErkJggg=="
      filter="url(#plomo)"
    />
  </Svg>
  )
}
export default Jbl
