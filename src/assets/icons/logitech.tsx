import * as React from "react"
import Svg, { Defs, FeColorMatrix, Filter, Image } from "react-native-svg"
function Logitech () {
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
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARgAAACgBAMAAAAlTm4TAAAAHlBMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC3KG9qAAAACXRSTlMAgkLivyikZhDtEvYyAAAFL0lEQVR42u2Zz3PSQBTHX7EBvBF/c4s4/ugNdarmhg7OyA1bR6c3Rsap3LA6zvRWxR/XtgHq/rdmd5N8XSAkJJkxh/c50L6SbD7svrx9pMQwDMMwDMMwDMMwDMMwDMMwDMOYVFp3qSS8GwpxRqXAuipEWWQqI1EamUpPlEbGGonyyDRFeWR+iPLIWG6JZD6L8sjURIlkjkskY4lkmVar5STPcO/hCaXiuz8erWQ/hYz/zikl0RNiN53Mjj8ercQtSGbLP8jLKbMFkydHRNllLgmfflYZvKF5ekJ5ZC4LH4cq/msnq4wbuRD9ZxkUmSnmJc8yZZPBEJoB5ZSpqPzPIYOUuaDsMthVBvlkepiYvDLWp+uUS6YeZgzlkAF5ZJC/u6llWq0HxnTcto9iZfY+XUHhkXGr/49MxbblUKAqNOOUMq9lJXiIK9xTse0zJv/FIfuG+oMjtYayJr8nH5z7xAll3rqoJygOKOOJMm+CRXVIc0dEdORBDQqihu8SVLAX5INzPUfLfNPhy+Wb6SKVDLaOuS5Kv0S8DPrqhlnQ5vqqbuDWX+rET1PJ1Eci5JnKfneNTFXg6pJ/zsUWhGzFIUh/q2tiyGxjCE9OzUTEy2Bi/MDcj6eGjLe0MzVwL5gYMnp81KXRGhk9UFeVsZnOB3wQBMa9IzROChn9nnfl6KrOsjBuBbGWacm76bntTFSe62Z/Hqyod3hb+u9qM8++P5Q/26h56WXUKnkN0hfw9LbmjYP4PJChCtJ3EOZVX6/SLT9s+pGWaQRJOFu8NqWROQjTrd6Ts4tYXnBqytTdMHEnMlavj/R3tAu9Zv4PnYXnmWSa8kaMLjCQsehHbbRjyNTCO0791qbjKDkmYy3TwU6fRaYnT8QFZDxHPDBkqrgrXLkSI2P724kyw80qg/XVv2KK5ZhtQ+aSrPy2wpVL4uJYY6PEB9zsbtIv0RjnC/GpIXPZGGUu3/uzSqaZUcbCbQgZ1M7ZGpkpjk2QSVv00BssyzRlHC/jpZBBo9fOOTO99TMjUiwTKvpsw5xxA5kZ4tOlBH5uR6gTEmWaaCHMjXKFDI6z5AfFnaAEzLtp22yrUQbWyezENVcrZEZqs5Zsq4s3o3iyVGe2MG0/5QsK5Fa8zCVsnYkyO+Gn1fUUdVRqmhVYvWrT+mMpcRBV5NEgVqaKZilRZjts8bawUU5l/EvFhozqTV7preJR8KG9vjp2HiODZvAshUwleDpQc3X21IRuzl/r2JTZUS1D37qnJlGfO3dUAz+Ok6m7MesU21x5Orc7qAtBbMpUBbhQK4kwRsaPcEKizGSh7dw3YkPG6I+9hRb1JEYGA46TZfQF0EZbZgyZjnn1XfPYp3Ezg0b5LEkGF4j6mjuIl2Tq0SJO1cH7ODZWBp/2ZbIMXRWaW/j/B2JTxs9zfGuTFwrP/UixMmjbvVvrZTCi9zEq2EMVX6cVMvRbqT53wo/9RR37Ia7oYZ0w5koZ8O5a96ZD4P6N7mGfYrhvG8d+t7s24mXMtH9iX0mSAZb/ZDnU2MOziXwcGM+B08vUFluKIqitlHETZSpmSzGjQhitkuklLxM2ZgteealuKoPpmGOENhU+NWcb/mPTidKuUZBMNZvMAb6yqtapII6zyOjHNR+CL/7TAv9jmkXGCmrTEC19IXyDzIZJg02/ON5AJlOuzalI3rqQyXAbNqhQfrsby+DR6yMqGOuru5kMuqt5nwrH8rd8SgsewXuHJ1QS9lqlUWEYhmEYhmEYhmEYhmEYhmEYhvmf/AWXiiA1Q4YosgAAAABJRU5ErkJggg=="
      filter="url(#plomo)"
    />
  </Svg>
  )
}
export default Logitech
