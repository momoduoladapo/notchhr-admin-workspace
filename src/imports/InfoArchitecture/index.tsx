import svgPaths from "./svg-ot34evl1ux";

function TrafficLights() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights />
    </div>
  );
}

function LinkOutsideLinks() {
  return (
    <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
      <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
      <div className="content-stretch flex flex-col items-start px-[8px] py-[16px] relative size-full">
        <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] whitespace-nowrap">Host Virtual Exhibition</p>
      </div>
    </div>
  );
}

function Content() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Home</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Login</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Create Account</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Search</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Log in or Sign Up">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Artworks / Gallery</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Curators</p>
            </div>
          </div>
          <LinkOutsideLinks />
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Events</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Contact Us</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Visit NomartVerse</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageContainer() {
  return (
    <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
      <div className="content-stretch flex flex-col items-center overflow-clip relative rounded-[inherit] size-full">
        <Header />
        <Content />
      </div>
      <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
    </div>
  );
}

function TrafficLights1() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header1() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights1 />
    </div>
  );
}

function LinkOutsideLinks1() {
  return (
    <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
      <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
      <div className="content-stretch flex flex-col items-start px-[8px] py-[16px] relative size-full">
        <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] whitespace-nowrap">Host Virtual Exhibition</p>
      </div>
    </div>
  );
}

function Content1() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Admin Dashboard</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Artwork</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Curators</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Earnings</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Log in or Sign Up">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Messaging</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Drafts</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">User Profile</p>
            </div>
          </div>
          <LinkOutsideLinks1 />
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Contact Us / Support</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Ban User</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageContainer1() {
  return (
    <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
      <div className="content-stretch flex flex-col items-center overflow-clip relative rounded-[inherit] size-full">
        <Header1 />
        <Content1 />
      </div>
      <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
    </div>
  );
}

function TrafficLights2() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header2() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights2 />
    </div>
  );
}

function Content2() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full whitespace-pre-wrap">{`Upload / Edit  Artwork`}</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Save as draft</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Edit Artwork</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights3() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header3() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights3 />
    </div>
  );
}

function Content3() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">User Profile</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Update profile</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Edit Profile</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Delete Profile</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights4() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header4() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights4 />
    </div>
  );
}

function Content4() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Ban User</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Remove User</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Approve User</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights5() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header5() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights5 />
    </div>
  );
}

function Content5() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] capitalize font-['Open_Sans:SemiBold',sans-serif] font-semibold leading-[normal] relative shrink-0 text-[#222] text-[18px] w-full" style={{ fontVariationSettings: '"wdth" 100' }}>
            Earnings
          </p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">income</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">{` transactions`}</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Add wallet</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Log in or Sign Up">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">{` withdraw`}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights6() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header6() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights6 />
    </div>
  );
}

function Content6() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Messaging</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">inbox</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">drafts</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">sent</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Trash</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights7() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header7() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights7 />
    </div>
  );
}

function Content7() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Drafts</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Publish</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Delete</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights8() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header8() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights8 />
    </div>
  );
}

function Content8() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Contact Us</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Live Chat</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights9() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header9() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights9 />
    </div>
  );
}

function Content9() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Events</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">All Events</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights10() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header10() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights10 />
    </div>
  );
}

function Content10() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">{`Host Virtual Exhibition & Visit NomartVerse`}</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <div className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[0] not-italic relative shrink-0 text-[#222] text-[18px] w-full">
                <p className="leading-[normal] mb-0">NomartVerse Gallery</p>
                <p className="leading-[normal]">Spatial.io</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights11() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header11() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights11 />
    </div>
  );
}

function Content11() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Curators</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">View Curator</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights12() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header12() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights12 />
    </div>
  );
}

function Content12() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">View Artwork</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Buy Artwork</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Comment</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">View in NomartVerse</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Artist Gallery</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Related Artworks</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights13() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header13() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights13 />
    </div>
  );
}

function Content13() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">View Curator</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Gallery</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Similar Curators</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Outside Links">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Comment</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights14() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header14() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights14 />
    </div>
  );
}

function Content14() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Buy Artwork</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Payment Screen</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights15() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header15() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights15 />
    </div>
  );
}

function Content15() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Comment</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Create Comment</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights16() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header16() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights16 />
    </div>
  );
}

function Content16() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Artworks / Gallery</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">View Artwork</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights17() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header17() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights17 />
    </div>
  );
}

function Content17() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Search</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Search Results Listing</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights18() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header18() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights18 />
    </div>
  );
}

function Content18() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Create Account</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Login</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights19() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header19() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights19 />
    </div>
  );
}

function Content19() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Login</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Create Account</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Forgot Password</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrafficLights20() {
  return (
    <div className="absolute contents left-[16px] top-[16px]" data-name="Traffic Lights">
      <div className="absolute left-[16px] size-[10px] top-[16px]" data-name="Red">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#F74A4A" id="Red" r="5" />
        </svg>
      </div>
      <div className="absolute left-[36px] size-[10px] top-[16px]" data-name="Yellow">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#FFAE1B" id="Yellow" r="5" />
        </svg>
      </div>
      <div className="absolute left-[56px] size-[10px] top-[16px]" data-name="Green">
        <svg className="absolute block inset-0 size-full" fill="none" height="10" preserveAspectRatio="none" viewBox="0 0 10 10" width="10">
          <circle cx="5" cy="5" fill="#259F46" id="Green" r="5" />
        </svg>
      </div>
    </div>
  );
}

function Header20() {
  return (
    <div className="h-[42px] overflow-clip relative shrink-0 w-full" data-name="Header">
      <div className="absolute h-[42px] left-0 right-0 top-0" data-name="Top Bar">
        <svg className="absolute block inset-0 size-full" fill="none" height="42" preserveAspectRatio="none" viewBox="0 0 296 42" width="296">
          <path d="M0 0H296V42H0V0Z" fill="black" id="Top Bar" />
        </svg>
      </div>
      <TrafficLights20 />
    </div>
  );
}

function Content20() {
  return (
    <div className="relative shrink-0 w-full" data-name="Content">
      <div className="flex flex-col items-center justify-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[8px] items-center justify-center p-[16px] relative size-full">
          <p className="[word-break:break-word] font-['IBM_Plex_Mono:Bold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#464646] text-[18px] w-full">Forgot Password</p>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Public">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Login</p>
            </div>
          </div>
          <div className="bg-white drop-shadow-[0px_3px_1px_rgba(0,0,0,0.1)] relative rounded-[3px] shrink-0 w-full" data-name="Link / Member Only">
            <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-0 pointer-events-none rounded-[3px]" />
            <div className="content-stretch flex flex-col items-start p-[16px] relative size-full">
              <p className="[word-break:break-word] capitalize font-['IBM_Plex_Mono:SemiBold',sans-serif] leading-[normal] not-italic relative shrink-0 text-[#222] text-[18px] w-full">Create Account</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InfoArchitecture() {
  return (
    <div className="contents relative size-full" data-name="info architecture">
      <PageContainer />
      <PageContainer1 />
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center pb-[10px] relative size-full">
            <Header2 />
            <Content2 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center pb-[10px] relative size-full">
            <Header3 />
            <Content3 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center pb-[10px] relative size-full">
            <Header4 />
            <Content4 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header5 />
            <Content5 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header6 />
            <Content6 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center pb-[10px] relative size-full">
            <Header7 />
            <Content7 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center pb-[10px] relative size-full">
            <Header8 />
            <Content8 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header9 />
            <Content9 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center pb-[10px] relative size-full">
            <Header10 />
            <Content10 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header11 />
            <Content11 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header12 />
            <Content12 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header13 />
            <Content13 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center pb-[10px] relative size-full">
            <Header14 />
            <Content14 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center pb-[10px] relative size-full">
            <Header15 />
            <Content15 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header16 />
            <Content16 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center pb-[10px] relative size-full">
            <Header17 />
            <Content17 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header18 />
            <Content18 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header19 />
            <Content19 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute bg-white left-0 rounded-[10px] top-0 w-[296px]" data-name="Page Container">
        <div className="flex flex-col items-center overflow-clip rounded-[inherit] size-full">
          <div className="content-stretch flex flex-col items-center relative size-full">
            <Header20 />
            <Content20 />
          </div>
        </div>
        <div aria-hidden className="absolute border-2 border-[#464646] border-solid inset-[-2px] pointer-events-none rounded-[12px]" />
      </div>
      <div className="absolute h-[163.5px] left-0 top-0 w-[9px]" data-name="Page Container --> Page Container">
        <div className="absolute inset-[-0.92%_-72.73%]">
          <svg className="block size-full" fill="none" height="166.5" preserveAspectRatio="none" viewBox="0 0 22.0919 166.5" width="22.0919">
            <g id="Page Container --> Page Container">
              <path d={svgPaths.pc13b900} fill="white" />
              <path d={svgPaths.p2b6e8d00} fill="black" />
            </g>
          </svg>
        </div>
      </div>
      <div className="absolute h-[163.5px] left-0 top-0 w-[9px]" data-name="Page Container --> Page Container">
        <div className="absolute inset-[-0.92%_-72.73%]">
          <svg className="block size-full" fill="none" height="166.5" preserveAspectRatio="none" viewBox="0 0 22.0919 166.5" width="22.0919">
            <g id="Page Container --> Page Container">
              <path d={svgPaths.pc13b900} fill="white" />
              <path d={svgPaths.p2b6e8d00} fill="black" />
            </g>
          </svg>
        </div>
      </div>
      <div className="absolute h-[153.5px] left-0 top-0 w-[9px]" data-name="Page Container --> Page Container">
        <div className="absolute inset-[-0.98%_-72.73%]">
          <svg className="block size-full" fill="none" height="156.5" preserveAspectRatio="none" viewBox="0 0 22.0919 156.5" width="22.0919">
            <g id="Page Container --> Page Container">
              <path d={svgPaths.pc13b900} fill="white" />
              <path d={svgPaths.p1edb8600} fill="black" />
            </g>
          </svg>
        </div>
      </div>
      <div className="absolute h-[417.5px] left-0 top-0 w-[159.5px]" data-name="Page Container --> Page Container">
        <div className="absolute inset-[-0.36%_-0.94%_-2.65%_-0.94%]">
          <svg className="block size-full" fill="none" height="430.046" preserveAspectRatio="none" viewBox="0 0 162.5 430.046" width="162.5">
            <g id="Page Container --> Page Container">
              <path d={svgPaths.p3f1a5b00} fill="white" />
              <path d={svgPaths.p1c1c3400} fill="black" />
            </g>
          </svg>
        </div>
      </div>
      <div className="absolute h-[444.5px] left-0 top-0 w-[155.5px]" data-name="Page Container --> Page Container">
        <div className="absolute inset-[-0.34%_-0.96%_-2.49%_-0.96%]">
          <svg className="block size-full" fill="none" height="457.046" preserveAspectRatio="none" viewBox="0 0 158.5 457.046" width="158.5">
            <g id="Page Container --> Page Container">
              <path d={svgPaths.p3f1a5b00} fill="white" />
              <path d={svgPaths.p29f7cf00} fill="black" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}