import * as React from "react"
import Svg, { Defs, FeColorMatrix, Filter, Image } from "react-native-svg"
function Canon () {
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
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARgAAACgBAMAAAAlTm4TAAAAIVBMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABt0UjBAAAACnRSTlMAO3+/1qUQ71ogibRA0gAABQ9JREFUeNrtmcmP0zAUhx2YCS2nDjs9dcreE0gsoqcBCTTKCRASkFPFIhAnQAKhnCq2A6cBwYUTbVPSvr+SUMf+PauplQKiHN53yrhO/MXv2Y49ShAEQRAEQRAEQRAEQRAEQRAEQRAEQQDBRjtnQ62e4ESXNOndnlot+yIC6Rm1St6Ry021KuACzqlVcYCH6Fb7zYmE6LJaDY8I6OStxZS11CoIEjJkJ5UmPEXjlYypj2TJXYxNl66of886XHjzEWUN9c+JkbssMLuI6Lly2HeJrrp+T27TPUzfztRdP3GesgubyuXzpewkbjiqAFotuKHAYyK3a8LjlDPiRV9ndfDrNn66X8yhV3cUYz/euH4c80dZxqRz/XWdvekpXWmIooNk69TvzK771oUM457jknN21i0xbgB1DKXrCgT6SQhINNd972BXL0I9Mb2dULZ5TJe9QNeiUtClnLlE2E0WHoG1WclrVfAetSZuT1HW06+pr3Wz8ezNDuvCi8XrxQhAzazJo0VRGvLiTtHFiK/rXOvi7wDXeqL8kl/tmN6ltGGTSKNqkfMwgPJXPFsT+xQeIhvzzwmbsyP+m468DnCEWBwkcDoibg9qrNyde7AebGiOFAKDvLl2TmwTvx05Mg9NN3cQyLw+ao3bCRp1cwPxBk3CSolCN5xPzY39mTtkuroSUmAL9xdxe1gq08QYdIKH5AV7imfZ1EcUukxml65kdKG/F6M2TMpkOhgl7kQ47C1cN3pGBs9rMplvttIa0pTLNNCuK4OB8J1PvyZ5S+fqviuj24EMprNdiJ6uhJ79ViZDli0F4gyVQB3TnkcmsJUwOgZcZoRrVyYoXZgCLH8OkdH2yayjUoh8XE6GF69te9f3gVfmsb6awj6nV0VmV6nMm573K2zokbGVJs7w6C8ts4gnxyKia5s260ZemZhFpokc+Esyb0mzbYdqzyNjQpPxYtr6SzLYUm1jbHtkMLegCn2vmsB4DuC64ILpdI9MiJdjNw+WlHnmG0EuWx6ZgL9cUEUGkGXg7xjO1CvDI7OcTFT6bQW+2Xlr88gdVPXLoP3uUjJYKFNvlF7kIyjsGDGvDDfuLCXTJMtOmUxSDNSGsw+uMppS/vgflWR2lyxOJQk+cNX7HpmELwF7lhnafDhNPfl71v0ubHlkusSM11FeQQb30tizD++7blsemU7ZRNOqJtOc2zeBfbbBhtuPU49ME7MRbmhUkIE79iogTHYWyEw8MmtO2BOTzD4ZEPFDCIfdmW2w725sxh6ZGnHjGMO8isxjslxUDvHQTWC0n3lkwoQbd9DnVWSCZEHXPKDrVgZDG2Erl0EGs4mm5ZXhHC4/uQqivMnA3eFFqXmGR2aNz6J7tFZlGXQN/y3s0IRl1HN9KnrPjBSPTMAfto5+rSTDT4HTPk47qc8DczMf6UnaK+Smi2Wwq71hBmtrCZkwhk121x6mXHFPH0fRr7bMqZBPZhf7QlrHbOqVAbWEwOhWu30sMYczYURgbLNz7JMxxsNirN5YSgZHcPMBe0SgZcOWeWVqWOpj7VRNBueWLjghPYWxxpbhxmIZZOHw0DutVF0GR6UgZUfl5gNvm+dQyysTdvihe1UZEBwn8LI/dwCcburN/4amkd9RXM7uRrGuZt4Au/byG3Y8G8ccvXl0RY8s/Y/L8H0ye6sP6rf5tNE+Ddk/I9j3f/zvVRAEQRAEQRAEQRAEQRAEQRAEQRAE4b/mJ+8X2R3toYdvAAAAAElFTkSuQmCC"
      filter="url(#plomo)"
    />
  </Svg>
  )
}
export default Canon
